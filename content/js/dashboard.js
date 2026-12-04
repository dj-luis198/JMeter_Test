/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.35423197492163, "KoPercent": 1.64576802507837};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7347007397444519, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9918e725-2b91-48d5-8bd1-9e3a02569e93"], "isController": false}, {"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8d0b1f13-c771-4c8f-b922-126ed8094e87"], "isController": false}, {"data": [0.39285714285714285, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.39285714285714285, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/8e201b8b-67f4-49f6-b856-7053f21189a4"], "isController": false}, {"data": [0.9230769230769231, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.75, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=203fa757-40f0-4e31-994b-b8e7c36701f1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b26402d1-3ac7-4845-8bd6-502946a81762"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.4166666666666667, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f83a3d4a-1fe7-4d67-b4f0-71215d1a0bda"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8b4f4790-829f-45c0-b9f7-4284f2cf4b06"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6944444444444444, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6944444444444444, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.5, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.6818181818181818, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/8b4f4790-829f-45c0-b9f7-4284f2cf4b06"], "isController": false}, {"data": [0.6818181818181818, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.0, 500, 1500, "login"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/32d3f3a5-5a9b-4031-be87-8ee7df61626f"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6b8eda64-47bb-4cb1-9bdc-6c4e30c889e8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b9d3ba1c-1ee3-4037-b426-e9b8cf6a171a"], "isController": false}, {"data": [0.6111111111111112, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c9c83866-8da0-4bcc-8751-c02da88dba84"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.2777777777777778, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/e731e99b-c64b-492d-b53e-ee0e65074c82"], "isController": false}, {"data": [0.30434782608695654, 500, 1500, "register"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/a5398f9a-3914-424a-9723-8b72bbb2ded6"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.35454545454545455, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.30434782608695654, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=35c804fe-b223-4850-ab94-56b1f836d83a"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8d0b1f13-c771-4c8f-b922-126ed8094e87"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8e201b8b-67f4-49f6-b856-7053f21189a4"], "isController": false}, {"data": [0.3181818181818182, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f83a3d4a-1fe7-4d67-b4f0-71215d1a0bda"], "isController": false}, {"data": [0.25, 500, 1500, "addBook"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/9918e725-2b91-48d5-8bd1-9e3a02569e93"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/203fa757-40f0-4e31-994b-b8e7c36701f1"], "isController": false}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.990909090909091, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.4909090909090909, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8892215568862275, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/5e7a90a2-4646-47fe-844d-00fb927bdb0e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/f580a7b6-25eb-4a7e-84a1-1c956672fb70"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/b9d3ba1c-1ee3-4037-b426-e9b8cf6a171a"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6b8eda64-47bb-4cb1-9bdc-6c4e30c889e8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/35c804fe-b223-4850-ab94-56b1f836d83a"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=32d3f3a5-5a9b-4031-be87-8ee7df61626f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a5398f9a-3914-424a-9723-8b72bbb2ded6"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c9c83866-8da0-4bcc-8751-c02da88dba84"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1276, 21, 1.64576802507837, 473.8808777429463, 143, 3255, 159.0, 1165.3, 1446.0, 2141.9100000000003, 4.998061096988238, 715.5018440081532, 3.651501217689846], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9918e725-2b91-48d5-8bd1-9e3a02569e93", 1, 0, 0.0, 460.0, 460, 460, 460.0, 460.0, 460.0, 460.0, 2.1739130434782608, 0.39274796195652173, 1.4988111413043477], "isController": false}, {"data": ["see books", 55, 0, 0.0, 2177.6181818181826, 1743, 2774, 2201.0, 2503.6, 2652.6, 2774.0, 0.24679945973354633, 296.9825365543654, 1.213511015389068], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/8d0b1f13-c771-4c8f-b922-126ed8094e87", 3, 0, 0.0, 321.0, 240, 464, 259.0, 464.0, 464.0, 464.0, 0.04661063033109085, 0.029966144174448053, 0.02989028051831021], "isController": false}, {"data": ["deleteBook", 14, 2, 14.285714285714286, 824.3571428571429, 145, 2454, 578.5, 2007.0, 2454.0, 2454.0, 0.07629053615898948, 0.015028213875068799, 0.05133220645853882], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, 14.285714285714286, 824.3571428571429, 145, 2454, 578.5, 2007.0, 2454.0, 2454.0, 0.07485310078970021, 0.014745058358685366, 0.05036502582431977], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 13, 0, 0.0, 192.9230769230769, 143, 438, 146.0, 438.0, 438.0, 438.0, 0.18375337470140074, 0.07039830310825901, 0.10360973786874356], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 13, 0, 0.0, 214.46153846153845, 146, 441, 147.0, 439.4, 441.0, 441.0, 0.18374038896426956, 0.13654925390801675, 0.09222906242933063], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 13, 0, 0.0, 335.7692307692308, 145, 1008, 148.0, 839.5999999999999, 1008.0, 1008.0, 0.18299549549549549, 4.1845098272100225, 0.10655033695805179], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8e201b8b-67f4-49f6-b856-7053f21189a4", 3, 0, 0.0, 953.3333333333334, 237, 2138, 485.0, 2138.0, 2138.0, 2138.0, 0.019800934604113314, 0.02375209766150962, 0.012697864964226311], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 13, 0, 0.0, 357.6923076923077, 145, 1010, 433.0, 841.1999999999998, 1010.0, 1010.0, 0.18300837615260085, 12.71255202101077, 0.10637911768846343], "isController": false}, {"data": ["goToProfile", 14, 2, 14.285714285714286, 488.4285714285714, 145, 2138, 257.0, 1718.0, 2138.0, 2138.0, 0.07574405003435533, 0.16032737153268084, 0.048956777875162984], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=203fa757-40f0-4e31-994b-b8e7c36701f1", 1, 0, 0.0, 796.0, 796, 796, 796.0, 796.0, 796.0, 796.0, 1.256281407035176, 0.22696490263819094, 0.8661471419597989], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b26402d1-3ac7-4845-8bd6-502946a81762", 1, 0, 0.0, 280.0, 280, 280, 280.0, 280.0, 280.0, 280.0, 3.571428571428571, 1.1404854910714284, 2.130998883928571], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 20, 0, 0.0, 147.09999999999997, 143, 151, 147.0, 149.8, 150.95, 151.0, 0.11642121194481635, 0.08652006083008325, 0.058437991151987896], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 20, 0, 0.0, 175.65, 145, 439, 146.5, 405.7000000000006, 438.75, 439.0, 0.1164198565707367, 0.039894265303390145, 0.06590682700591413], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 1279.0, 716, 2768, 1084.5, 2768.0, 2768.0, 2768.0, 0.0464457397645201, 13.656589634472029, 0.02648858595945287], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 1305.0, 1296, 1315, 1304.5, 1315.0, 1315.0, 1315.0, 0.046235647684364646, 41.60291705999075, 0.026323615820297446], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 293.6666666666667, 146, 443, 293.5, 443.0, 443.0, 443.0, 0.046545905899693575, 0.08236443504906714, 0.025772977192506107], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f83a3d4a-1fe7-4d67-b4f0-71215d1a0bda", 1, 0, 0.0, 864.0, 864, 864, 864.0, 864.0, 864.0, 864.0, 1.1574074074074074, 0.20910192418981483, 0.7979781539351852], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 147.36363636363637, 145, 151, 147.0, 151.0, 151.0, 151.0, 0.05843541823822526, 0.04342710281180608, 0.029331840795359165], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 227.8181818181818, 144, 439, 152.0, 438.2, 439.0, 439.0, 0.05834522338264389, 0.03154495830968584, 0.032384085279500145], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 425.8181818181818, 146, 1457, 154.0, 1427.4, 1457.0, 1457.0, 0.058031875326429304, 9.506830862802095, 0.03320964740360114], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 333.45454545454544, 145, 1009, 152.0, 951.4000000000002, 1009.0, 1009.0, 0.058258083309059135, 3.127358459338506, 0.033395991115642294], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8b4f4790-829f-45c0-b9f7-4284f2cf4b06", 1, 0, 0.0, 2209.0, 2209, 2209, 2209.0, 2209.0, 2209.0, 2209.0, 0.4526935264825713, 0.08178545156179266, 0.31211096650067904], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 146.83333333333331, 145, 148, 147.5, 148.0, 148.0, 148.0, 0.046650857209501226, 0.03466924056292034, 0.026195549702600785], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 20, 0, 0.0, 218.15, 144, 1292, 147.0, 406.30000000000064, 1249.1499999999994, 1292.0, 0.1164232450651097, 5.267702745623941, 0.06794387817471637], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 784.1666666666666, 143, 1445, 1004.5, 1318.1000000000001, 1445.0, 1445.0, 0.08848687444695703, 44.24429175167142, 0.04779597016025956], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 20, 0, 0.0, 204.20000000000002, 145, 719, 146.0, 441.20000000000005, 705.1499999999999, 719.0, 0.11642188964369081, 1.7414054268608585, 0.06805678041085285], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 676.9444444444443, 144, 1153, 719.0, 1152.1, 1153.0, 1153.0, 0.08848600446362734, 14.464946177158813, 0.04788191235461258], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 748.2142857142857, 149, 2209, 599.0, 1925.0, 2209.0, 2209.0, 0.07513470579395917, 0.014800530773028788, 0.05103667445742009], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 628.6363636363636, 295, 1609, 579.0, 1578.0, 1609.0, 1609.0, 0.057986294148655776, 12.68657646118872, 0.12771501877965208], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8b4f4790-829f-45c0-b9f7-4284f2cf4b06", 3, 0, 0.0, 598.0, 250, 996, 548.0, 996.0, 996.0, 996.0, 0.04185267857142857, 0.02690723964146205, 0.026839120047433034], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 669.7272727272729, 192, 1157, 659.5, 1145.0, 1155.2, 1157.0, 0.09813630240255511, 0.060280990440631996, 0.044372175793342794], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 147.05555555555554, 145, 151, 147.0, 150.1, 151.0, 151.0, 0.08866820358219543, 0.06589502238872141, 0.04450728187621919], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 244.61111111111111, 145, 452, 147.5, 440.3, 452.0, 452.0, 0.08866907715194924, 0.09771301514270794, 0.046431962492980365], "isController": false}, {"data": ["login", 22, 0, 0.0, 3024.0909090909095, 1832, 5192, 2989.0, 4203.6, 5045.449999999998, 5192.0, 0.09324957825758924, 30.55235837985216, 0.18286487341369753], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/32d3f3a5-5a9b-4031-be87-8ee7df61626f", 3, 0, 0.0, 1440.0, 485, 2537, 1298.0, 2537.0, 2537.0, 2537.0, 0.015960503075056927, 0.0220028419670788, 0.010235088234981166], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 20, 0, 0.0, 184.4, 146, 561, 150.0, 408.9000000000006, 554.8, 561.0, 0.12226657781962011, 0.09898339161373543, 0.04346194758431809], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6b8eda64-47bb-4cb1-9bdc-6c4e30c889e8", 1, 0, 0.0, 489.0, 489, 489, 489.0, 489.0, 489.0, 489.0, 2.044989775051125, 0.36945616053169733, 1.409924591002045], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b9d3ba1c-1ee3-4037-b426-e9b8cf6a171a", 1, 0, 0.0, 243.0, 243, 243, 243.0, 243.0, 243.0, 243.0, 4.11522633744856, 0.7434735082304527, 2.837255658436214], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 967.2777777777777, 294, 1591, 1170.0, 1466.8000000000002, 1591.0, 1591.0, 0.08842210749180866, 58.829561475470236, 0.18629471149831262], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c9c83866-8da0-4bcc-8751-c02da88dba84", 3, 0, 0.0, 606.0, 264, 1186, 368.0, 1186.0, 1186.0, 1186.0, 0.017888660974097217, 0.024660963289486238, 0.011471569700186042], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 13, 0, 0.0, 618.3076923076923, 295, 1157, 582.0, 1106.2, 1157.0, 1157.0, 0.18260991712319147, 17.066235601910382, 0.4070999482019947], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 9, 3, 33.333333333333336, 1179.2222222222222, 145, 2915, 1448.0, 2915.0, 2915.0, 2915.0, 0.06927446543204174, 55.25707501558675, 0.11930602379962744], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e731e99b-c64b-492d-b53e-ee0e65074c82", 1, 0, 0.0, 550.0, 550, 550, 550.0, 550.0, 550.0, 550.0, 1.8181818181818181, 0.5806107954545454, 1.084872159090909], "isController": false}, {"data": ["register", 23, 7, 30.434782608695652, 904.6956521739131, 345, 1568, 961.0, 1508.4, 1559.6, 1568.0, 0.09333468600994217, 0.02926219945216597, 0.042109985289641876], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/a5398f9a-3914-424a-9723-8b72bbb2ded6", 3, 0, 0.0, 1311.0, 261, 3255, 417.0, 3255.0, 3255.0, 3255.0, 0.029858768027231197, 0.02426996867317588, 0.019147712569546047], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 20, 0, 0.0, 410.7, 292, 1441, 296.0, 588.8, 1398.3999999999994, 1441.0, 0.11631964638827498, 7.129195913181924, 0.2601175373676864], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 14, 0, 0.0, 149.85714285714283, 147, 158, 149.0, 156.0, 158.0, 158.0, 0.12934100756644895, 0.10041611427278019, 0.04597668628338615], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 16, 0, 0.0, 532.6875, 293, 1452, 441.0, 1064.2000000000003, 1452.0, 1452.0, 0.08055177969088255, 6.14003285788904, 0.17987471995670343], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 9, 0, 0.0, 154.44444444444446, 145, 215, 147.0, 215.0, 215.0, 215.0, 0.04408479956111133, 0.032762238736333715, 0.02212850290469846], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 9, 0, 0.0, 145.88888888888889, 144, 149, 146.0, 149.0, 149.0, 149.0, 0.0440854473938153, 0.011796301353423235, 0.02514248171678529], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 9, 0, 0.0, 211.33333333333337, 146, 438, 147.0, 438.0, 438.0, 438.0, 0.044085231447465095, 0.011882347538574577, 0.02591729426891991], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 9, 0, 0.0, 242.77777777777777, 145, 437, 147.0, 437.0, 437.0, 437.0, 0.044085231447465095, 0.011882347538574577, 0.025960346252755326], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 149.0, 149, 149, 149.0, 149.0, 149.0, 149.0, 0.022980317358182716, 0.006777398283370293, 0.014205606335673495], "isController": false}, {"data": ["https://demoqa.com/books", 55, 0, 0.0, 1398.4363636363637, 1148, 2180, 1168.0, 1898.8, 2046.3999999999999, 2180.0, 0.2474301009964685, 296.01242141282586, 0.4885777970848235], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, 30.434782608695652, 904.6956521739131, 345, 1568, 961.0, 1508.4, 1559.6, 1568.0, 0.09095402867029165, 0.02851581809194266, 0.04103589965397924], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=35c804fe-b223-4850-ab94-56b1f836d83a", 1, 0, 0.0, 1641.0, 1641, 1641, 1641.0, 1641.0, 1641.0, 1641.0, 0.6093845216331506, 0.11009388330286411, 0.4201420627666057], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 10, 0, 0.0, 190.9, 145, 583, 147.0, 539.9000000000001, 583.0, 583.0, 0.04987904331994912, 0.013443960894830036, 0.029372131955009102], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 10, 0, 0.0, 204.10000000000002, 144, 438, 147.0, 437.4, 438.0, 438.0, 0.04987904331994912, 0.013443960894830036, 0.029323421951766963], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8d0b1f13-c771-4c8f-b922-126ed8094e87", 1, 0, 0.0, 460.0, 460, 460, 460.0, 460.0, 460.0, 460.0, 2.1739130434782608, 0.39274796195652173, 1.4988111413043477], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 14, 0, 0.0, 208.42857142857142, 145, 440, 146.0, 438.0, 440.0, 440.0, 0.13552234182606676, 0.036527506195307057, 0.07967231423759003], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 14, 0, 0.0, 186.92857142857142, 144, 433, 146.0, 432.5, 433.0, 433.0, 0.1355197181189863, 0.03652679902425803, 0.07980311525952026], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 10, 0, 0.0, 174.9, 144, 437, 146.0, 408.1000000000001, 437.0, 437.0, 0.04987954090870548, 0.013346674032212208, 0.028446925674496092], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 14, 0, 0.0, 190.92857142857144, 146, 449, 148.0, 441.5, 449.0, 449.0, 0.13552102995982768, 0.10071435917912976, 0.06802520449155414], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 10, 0, 0.0, 184.7, 146, 440, 148.0, 418.1000000000001, 440.0, 440.0, 0.04987854574112037, 0.03706794268456309, 0.025036691905210812], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 14, 0, 0.0, 228.78571428571428, 145, 437, 147.0, 436.5, 437.0, 437.0, 0.13552234182606676, 0.03626281412142802, 0.07729008557267869], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 10, 0, 0.0, 208.0, 147, 446, 149.5, 445.1, 446.0, 446.0, 0.04905279061325799, 0.038609911361607366, 0.01743673416330655], "isController": false}, {"data": ["deleteAccount", 13, 1, 7.6923076923076925, 765.0769230769231, 145, 3255, 485.0, 2427.399999999999, 3255.0, 3255.0, 0.07495689978262499, 0.014043157155789267, 0.051014837141720434], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8e201b8b-67f4-49f6-b856-7053f21189a4", 1, 0, 0.0, 940.0, 940, 940, 940.0, 940.0, 940.0, 940.0, 1.0638297872340425, 0.19219581117021278, 0.7334607712765958], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1349.9545454545455, 842, 2268, 1154.0, 2166.7, 2266.35, 2268.0, 0.09525417711215313, 0.04930147838812613, 0.043813200605297], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 10, 0, 0.0, 405.59999999999997, 294, 878, 299.0, 863.2, 878.0, 878.0, 0.049842000857282416, 0.07724536656299531, 0.11209582809992324], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f83a3d4a-1fe7-4d67-b4f0-71215d1a0bda", 3, 0, 0.0, 340.6666666666667, 239, 538, 245.0, 538.0, 538.0, 538.0, 0.020857232245281052, 0.024652542409705564, 0.013375243334376194], "isController": false}, {"data": ["addBook", 56, 7, 12.5, 1607.9285714285716, 742, 4471, 1297.5, 3095.300000000001, 3634.4999999999995, 4471.0, 0.25775212530435465, 83.58239243739155, 0.9366887712127697], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/9918e725-2b91-48d5-8bd1-9e3a02569e93", 3, 0, 0.0, 367.6666666666667, 244, 536, 323.0, 536.0, 536.0, 536.0, 0.022682766390188947, 0.022749219807347707, 0.014545914644750075], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/203fa757-40f0-4e31-994b-b8e7c36701f1", 3, 0, 0.0, 700.3333333333334, 440, 1206, 455.0, 1206.0, 1206.0, 1206.0, 0.0445335114673792, 0.02863075688413865, 0.028558273955318045], "isController": false}, {"data": ["https://demoqa.com/books-0", 55, 0, 0.0, 253.39999999999986, 145, 591, 148.0, 584.0, 587.4, 591.0, 0.2485572382127379, 0.18471880691395853, 0.1201521805813528], "isController": false}, {"data": ["https://demoqa.com/books-3", 55, 0, 0.0, 831.1818181818184, 717, 1174, 729.0, 1080.6, 1170.6, 1174.0, 0.24842476117346823, 73.045128263398, 0.12494018750423451], "isController": false}, {"data": ["https://demoqa.com/books-1", 55, 0, 0.0, 203.38181818181818, 144, 590, 148.0, 438.0, 440.2, 590.0, 0.24907164206140747, 0.440740054116475, 0.12113054467439544], "isController": false}, {"data": ["https://demoqa.com/books-2", 55, 0, 0.0, 1142.9636363636366, 1001, 1588, 1019.0, 1447.6, 1454.3999999999999, 1588.0, 0.24811097327168152, 223.2506898824292, 0.12454007838051201], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 16, 0, 0.0, 150.74999999999997, 147, 170, 149.5, 158.10000000000002, 170.0, 170.0, 0.08524967498561412, 0.06368750133202618, 0.03030359540504252], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 167, 7, 4.191616766467066, 307.55089820359285, 145, 2409, 151.0, 599.8000000000012, 1169.7999999999981, 2236.2799999999984, 0.7018281151502416, 1.522144719216222, 0.336533410380332], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 9, 0, 0.0, 151.22222222222223, 146, 168, 149.0, 168.0, 168.0, 168.0, 0.04660845788149023, 0.03609424521486499, 0.01656785026256098], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5e7a90a2-4646-47fe-844d-00fb927bdb0e", 1, 0, 0.0, 675.0, 675, 675, 675.0, 675.0, 675.0, 675.0, 1.4814814814814814, 0.47309027777777773, 0.8839699074074073], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 13, 0, 0.0, 149.84615384615384, 148, 154, 150.0, 152.8, 154.0, 154.0, 0.16166942333760306, 0.13119852616557437, 0.057468427827038586], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 9, 0, 0.0, 398.77777777777777, 292, 651, 296.0, 651.0, 651.0, 651.0, 0.04405329469696228, 0.06827400262117103, 0.09907689227256262], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f580a7b6-25eb-4a7e-84a1-1c956672fb70", 1, 0, 0.0, 655.0, 655, 655, 655.0, 655.0, 655.0, 655.0, 1.5267175572519083, 0.4875357824427481, 0.9109613549618321], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b9d3ba1c-1ee3-4037-b426-e9b8cf6a171a", 3, 0, 0.0, 1186.6666666666667, 436, 2650, 474.0, 2650.0, 2650.0, 2650.0, 0.06238822110385559, 0.028229045356236743, 0.040008071476105314], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 14, 0, 0.0, 462.2857142857143, 293, 886, 305.5, 877.0, 886.0, 886.0, 0.13532715339332838, 0.20973065667501184, 0.3043539397117532], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6b8eda64-47bb-4cb1-9bdc-6c4e30c889e8", 3, 0, 0.0, 375.0, 240, 467, 418.0, 467.0, 467.0, 467.0, 0.021944261575597982, 0.025937374277668054, 0.014072329200497403], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 148.63636363636365, 146, 158, 148.0, 156.20000000000002, 158.0, 158.0, 0.057869761471364994, 0.047979909657411016, 0.020570891773024274], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/35c804fe-b223-4850-ab94-56b1f836d83a", 3, 0, 0.0, 503.0, 266, 908, 335.0, 908.0, 908.0, 908.0, 0.02056456588201423, 0.024306620676300024, 0.013187563407411469], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=32d3f3a5-5a9b-4031-be87-8ee7df61626f", 1, 0, 0.0, 606.0, 606, 606, 606.0, 606.0, 606.0, 606.0, 1.6501650165016502, 0.29812551567656764, 1.1377114273927393], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 172.1111111111111, 146, 440, 149.0, 283.40000000000026, 440.0, 440.0, 0.08702883555418028, 0.06756633229059895, 0.030936031388400023], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a5398f9a-3914-424a-9723-8b72bbb2ded6", 1, 0, 0.0, 592.0, 592, 592, 592.0, 592.0, 592.0, 592.0, 1.6891891891891893, 0.30517578125, 1.1646167652027029], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c9c83866-8da0-4bcc-8751-c02da88dba84", 1, 0, 0.0, 877.0, 877, 877, 877.0, 877.0, 877.0, 877.0, 1.1402508551881414, 0.20600235176738882, 0.7861495153933865], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 16, 0, 0.0, 185.625, 146, 461, 148.0, 446.3, 461.0, 461.0, 0.0807293900390024, 0.059995181464532046, 0.04052236960942112], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 16, 0, 0.0, 236.93749999999997, 144, 437, 147.0, 436.3, 437.0, 437.0, 0.08061225003904657, 0.029137313521193465, 0.04555103826058918], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 16, 0, 0.0, 309.06249999999994, 145, 1304, 147.0, 699.2000000000006, 1304.0, 1304.0, 0.0807293900390024, 4.56042709158497, 0.047026446443618086], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 16, 0, 0.0, 273.625, 144, 1008, 148.5, 609.0000000000005, 1008.0, 1008.0, 0.08061184389516429, 1.501779364753479, 0.04703669602281315], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 33.333333333333336, 0.54858934169279], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 9.523809523809524, 0.15673981191222572], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 4.761904761904762, 0.07836990595611286], "isController": false}, {"data": ["401/Unauthorized", 11, 52.38095238095238, 0.8620689655172413], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1276, 21, "401/Unauthorized", 11, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 9, 3, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 167, 7, "401/Unauthorized", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
