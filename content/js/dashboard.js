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

    var data = {"OkPercent": 98.3446200150489, "KoPercent": 1.655379984951091};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7553260167850226, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9ea7f927-9f36-4ee3-b773-61600c01bf10"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=bd1613fa-435f-4b50-8b93-500db15416bf"], "isController": false}, {"data": [0.5, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/89b4e991-4079-4bc7-b0a8-9c50b2e28142"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9761904761904762, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9523809523809523, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=09e64c54-c000-43bc-be4a-ca3dd89bf426"], "isController": false}, {"data": [0.8, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2ff1b852-74f0-4c98-926f-65eb3b73b0f7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9ae6eda7-f0d8-42a8-8c68-1b982c884d2a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=83db7e35-cb75-4e8c-9366-029fba0627ab"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=dcc6aa4f-a594-4157-be2f-2d18631f60ad"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=46831910-459c-46fa-8ff7-188c6b46d1a3"], "isController": false}, {"data": [0.8181818181818182, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/46831910-459c-46fa-8ff7-188c6b46d1a3"], "isController": false}, {"data": [0.0, 500, 1500, "login"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d0e85c95-98dd-4984-9337-4695c9009fc3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/2ff1b852-74f0-4c98-926f-65eb3b73b0f7"], "isController": false}, {"data": [0.5714285714285714, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7e806872-9089-4025-81ce-8681b6bfdc0b"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/facaa116-9a67-4689-9877-fa7d1de9f943"], "isController": false}, {"data": [0.2826086956521739, 500, 1500, "register"], "isController": true}, {"data": [0.8235294117647058, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/97c211f5-1ec2-4bf2-8033-ea5971e046e9"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/9ae6eda7-f0d8-42a8-8c68-1b982c884d2a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.35714285714285715, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.2826086956521739, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/09e64c54-c000-43bc-be4a-ca3dd89bf426"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9ea7f927-9f36-4ee3-b773-61600c01bf10"], "isController": false}, {"data": [0.5, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.38095238095238093, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8125, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/dcc6aa4f-a594-4157-be2f-2d18631f60ad"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/c5179f09-1a90-4479-a93c-0ceb5d276b87"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/bd1613fa-435f-4b50-8b93-500db15416bf"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/d0e85c95-98dd-4984-9337-4695c9009fc3"], "isController": false}, {"data": [0.3114754098360656, 500, 1500, "addBook"], "isController": true}, {"data": [0.8928571428571429, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/83db7e35-cb75-4e8c-9366-029fba0627ab"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9438202247191011, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c5179f09-1a90-4479-a93c-0ceb5d276b87"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b3100b45-20cb-45cb-b88a-40e5315bb213"], "isController": false}, {"data": [0.8055555555555556, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7e806872-9089-4025-81ce-8681b6bfdc0b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=facaa116-9a67-4689-9877-fa7d1de9f943"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9761904761904762, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9761904761904762, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=97c211f5-1ec2-4bf2-8033-ea5971e046e9"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1329, 22, 1.655379984951091, 435.86004514672726, 134, 4620, 153.0, 1122.0, 1262.5, 1839.8000000000006, 5.179226974068791, 721.3281924378513, 3.7895201031168897], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 2179.1607142857147, 1665, 5199, 2062.0, 2474.3, 3022.949999999997, 5199.0, 0.2589691179326865, 311.6265301866659, 1.2733491296787858], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/9ea7f927-9f36-4ee3-b773-61600c01bf10", 3, 0, 0.0, 364.0, 240, 495, 357.0, 495.0, 495.0, 495.0, 0.07041757622702627, 0.031862119451681804, 0.04515710454662817], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=bd1613fa-435f-4b50-8b93-500db15416bf", 1, 0, 0.0, 493.0, 493, 493, 493.0, 493.0, 493.0, 493.0, 2.028397565922921, 0.3664585446247465, 1.3984850405679514], "isController": false}, {"data": ["deleteBook", 15, 2, 13.333333333333334, 627.4, 143, 1221, 570.0, 1212.0, 1221.0, 1221.0, 0.09949192788825066, 0.01949031321717098, 0.06698864050913336], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, 13.333333333333334, 627.4, 143, 1221, 570.0, 1212.0, 1221.0, 1221.0, 0.09812836498518261, 0.019223193375026988, 0.06607054366385148], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/89b4e991-4079-4bc7-b0a8-9c50b2e28142", 1, 0, 0.0, 342.0, 342, 342, 342.0, 342.0, 342.0, 342.0, 2.923976608187134, 0.9337308114035087, 1.7446774488304093], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 21, 0, 0.0, 184.04761904761904, 140, 442, 143.0, 421.8, 440.09999999999997, 442.0, 0.09963703650985696, 0.02666069140986407, 0.05682424738452779], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 21, 0, 0.0, 173.66666666666669, 137, 455, 149.0, 374.8000000000002, 452.59999999999997, 455.0, 0.09963467286615742, 0.07404490825307207, 0.050011935403520426], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 21, 0, 0.0, 203.23809523809524, 135, 570, 142.0, 429.6, 555.9999999999998, 570.0, 0.09963940026570506, 0.02685593210286582, 0.058674373398652495], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 21, 0, 0.0, 237.23809523809524, 135, 592, 143.0, 540.6000000000001, 589.0999999999999, 592.0, 0.09950861697237925, 0.026820681918336593, 0.05850018302477764], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=09e64c54-c000-43bc-be4a-ca3dd89bf426", 1, 0, 0.0, 465.0, 465, 465, 465.0, 465.0, 465.0, 465.0, 2.150537634408602, 0.3885248655913978, 1.4826948924731183], "isController": false}, {"data": ["goToProfile", 15, 2, 13.333333333333334, 315.3333333333333, 139, 940, 255.0, 695.2000000000002, 940.0, 940.0, 0.10031364733734142, 0.20370331862623803, 0.0648381439300212], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2ff1b852-74f0-4c98-926f-65eb3b73b0f7", 1, 0, 0.0, 790.0, 790, 790, 790.0, 790.0, 790.0, 790.0, 1.2658227848101267, 0.22868868670886075, 0.8727254746835442], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9ae6eda7-f0d8-42a8-8c68-1b982c884d2a", 1, 0, 0.0, 492.0, 492, 492, 492.0, 492.0, 492.0, 492.0, 2.032520325203252, 0.36720337906504064, 1.4013274898373984], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 142.7058823529412, 137, 151, 142.0, 149.4, 151.0, 151.0, 0.09828009828009827, 0.0730382371007371, 0.049332002457002457], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 193.76470588235293, 135, 441, 144.0, 428.2, 441.0, 441.0, 0.09827612121492409, 0.034979253621764114, 0.055562591049935835], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 866.8333333333333, 686, 1033, 877.5, 1033.0, 1033.0, 1033.0, 0.08648648648648648, 25.42989864864865, 0.04932432432432433], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 1064.6666666666667, 933, 1327, 968.5, 1327.0, 1327.0, 1327.0, 0.08660383077611467, 77.92627916564426, 0.04930667318601059], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 285.0, 137, 444, 285.0, 444.0, 444.0, 444.0, 0.08760914639488362, 0.1550271223315714, 0.04851014258388575], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 147.63636363636365, 135, 163, 150.0, 160.60000000000002, 163.0, 163.0, 0.061995581405834346, 0.046072888134609316, 0.031118875822850445], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 193.9090909090909, 135, 444, 144.0, 435.8, 444.0, 444.0, 0.06200152185553645, 0.02505601273849449, 0.03488686483668236], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=83db7e35-cb75-4e8c-9366-029fba0627ab", 1, 0, 0.0, 500.0, 500, 500, 500.0, 500.0, 500.0, 500.0, 2.0, 0.361328125, 1.37890625], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 299.09090909090907, 139, 1253, 147.0, 1091.0000000000005, 1253.0, 1253.0, 0.06189407111066097, 5.07811071337137, 0.035903396718488884], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 273.6363636363636, 141, 737, 148.0, 677.8000000000002, 737.0, 737.0, 0.06190904997748762, 1.6700164094158036, 0.03597254368809095], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=dcc6aa4f-a594-4157-be2f-2d18631f60ad", 1, 0, 0.0, 1365.0, 1365, 1365, 1365.0, 1365.0, 1365.0, 1365.0, 0.7326007326007326, 0.13235462454212454, 0.5050938644688645], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 189.66666666666669, 135, 424, 144.0, 424.0, 424.0, 424.0, 0.0875912408759124, 0.06509466240875912, 0.049184534671532845], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 14, 0, 0.0, 920.5714285714286, 142, 1490, 1223.0, 1378.0, 1490.0, 1490.0, 0.06843656663521844, 43.990515195972996, 0.03603231061402266], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 226.76470588235293, 139, 1255, 144.0, 605.3999999999994, 1255.0, 1255.0, 0.0982795301082231, 5.226819083644552, 0.057280796902460455], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 14, 0, 0.0, 719.5714285714286, 140, 1035, 895.5, 1025.0, 1035.0, 1035.0, 0.06843957763003519, 14.37920490931756, 0.03610073144798592], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 208.52941176470588, 134, 701, 147.0, 476.1999999999998, 701.0, 701.0, 0.09827612121492409, 1.7247210873096623, 0.057374782853129226], "isController": false}, {"data": ["deleteBooks", 15, 2, 13.333333333333334, 547.4666666666667, 141, 1365, 493.0, 1131.6000000000001, 1365.0, 1365.0, 0.09822989725152746, 0.019243083387359777, 0.06679121399055683], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=46831910-459c-46fa-8ff7-188c6b46d1a3", 1, 0, 0.0, 673.0, 673, 673, 673.0, 673.0, 673.0, 673.0, 1.4858841010401187, 0.2684458580980683, 1.0244474368499257], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 473.6363636363637, 284, 1403, 306.0, 1240.6000000000006, 1403.0, 1403.0, 0.061841180604357, 6.812906271960647, 0.1376438422347154], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 466.76190476190476, 154, 1194, 419.0, 839.6000000000001, 1162.8999999999996, 1194.0, 0.09623404118816963, 0.05911251162827998, 0.043512071357541544], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 14, 0, 0.0, 167.28571428571428, 135, 443, 144.5, 307.0, 443.0, 443.0, 0.06843757027071948, 0.05086034275001711, 0.03435245226479473], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 14, 0, 0.0, 268.57142857142856, 136, 449, 149.0, 447.0, 449.0, 449.0, 0.06843924306197174, 0.09173608361320094, 0.034926165055900196], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/46831910-459c-46fa-8ff7-188c6b46d1a3", 3, 0, 0.0, 485.66666666666663, 256, 935, 266.0, 935.0, 935.0, 935.0, 0.0233326852031888, 0.027578444001555513, 0.01496269200855532], "isController": false}, {"data": ["login", 21, 0, 0.0, 2473.2380952380945, 1589, 3792, 2467.0, 3131.8, 3728.499999999999, 3792.0, 0.09051529061873666, 31.062453530096334, 0.1794521198357794], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d0e85c95-98dd-4984-9337-4695c9009fc3", 1, 0, 0.0, 976.0, 976, 976, 976.0, 976.0, 976.0, 976.0, 1.0245901639344264, 0.18510662141393444, 0.7064068903688525], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 165.8235294117647, 143, 443, 150.0, 214.1999999999998, 443.0, 443.0, 0.09810767605999574, 0.0794250619665395, 0.034874212974451604], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2ff1b852-74f0-4c98-926f-65eb3b73b0f7", 3, 0, 0.0, 464.66666666666663, 255, 873, 266.0, 873.0, 873.0, 873.0, 0.02832406506981882, 0.028407045729203054, 0.01816354433188251], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 14, 0, 0.0, 1109.9285714285716, 291, 1636, 1366.0, 1533.5, 1636.0, 1636.0, 0.06838775859121218, 58.46994983880028, 0.14130735107344355], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7e806872-9089-4025-81ce-8681b6bfdc0b", 1, 0, 0.0, 554.0, 554, 554, 554.0, 554.0, 554.0, 554.0, 1.8050541516245489, 0.3261084160649819, 1.2445002256317688], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 21, 0, 0.0, 454.23809523809524, 283, 1019, 298.0, 841.4000000000001, 1003.8999999999997, 1019.0, 0.09943652635067948, 0.15410719464700035, 0.2236350783062645], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, 40.0, 835.2, 139, 1677, 1139.0, 1657.3000000000002, 1677.0, 1677.0, 0.14382694741686802, 103.25561284662294, 0.23270750632838566], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/facaa116-9a67-4689-9877-fa7d1de9f943", 3, 0, 0.0, 481.3333333333333, 284, 674, 486.0, 674.0, 674.0, 674.0, 0.04732682326586632, 0.030703892828408713, 0.030349557888592657], "isController": false}, {"data": ["register", 23, 8, 34.78260869565217, 928.9565217391303, 193, 3400, 938.0, 1922.2000000000012, 3175.399999999997, 3400.0, 0.09969830426188576, 0.031104922712140652, 0.0449810708681555], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 439.0, 283, 1398, 294.0, 753.9999999999994, 1398.0, 1398.0, 0.09819608024352627, 7.053623904680488, 0.21936738077840612], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 18, 0, 0.0, 163.44444444444449, 136, 422, 150.0, 179.90000000000038, 422.0, 422.0, 0.1357343226857298, 0.10537967435073749, 0.048249310017193014], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/97c211f5-1ec2-4bf2-8033-ea5971e046e9", 3, 0, 0.0, 535.6666666666667, 233, 1123, 251.0, 1123.0, 1123.0, 1123.0, 0.030301805987636866, 0.030390580809866268, 0.019431822199103065], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 21, 0, 0.0, 536.5238095238094, 285, 1689, 574.0, 814.6000000000001, 1607.099999999999, 1689.0, 0.12192006688186527, 7.125611051763777, 0.2727156406754372], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 7, 0, 0.0, 144.71428571428572, 139, 149, 144.0, 149.0, 149.0, 149.0, 0.039817748476971115, 0.029591119717749047, 0.019986643278479647], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 7, 0, 0.0, 224.42857142857142, 139, 441, 143.0, 441.0, 441.0, 441.0, 0.03975759228021151, 0.01063826199685347, 0.022674251847308126], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9ae6eda7-f0d8-42a8-8c68-1b982c884d2a", 3, 0, 0.0, 1075.0, 562, 1723, 940.0, 1723.0, 1723.0, 1723.0, 0.026973080865296435, 0.027052103563143984, 0.017297190528852206], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 7, 0, 0.0, 144.0, 139, 149, 143.0, 149.0, 149.0, 149.0, 0.039818427968463806, 0.01073231066337501, 0.023408880504897665], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 7, 0, 0.0, 185.42857142857144, 142, 421, 147.0, 421.0, 421.0, 421.0, 0.039818427968463806, 0.01073231066337501, 0.02344776568846062], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 150.0, 141, 159, 150.0, 159.0, 159.0, 159.0, 1.4695077149155031, 0.4333899706098457, 0.9083968589272594], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 1441.5357142857142, 1087, 4620, 1175.5, 1850.0, 2424.499999999997, 4620.0, 0.2562542041705372, 306.56911656363116, 0.5060019539383068], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 8, 34.78260869565217, 928.9565217391303, 193, 3400, 938.0, 1922.2000000000012, 3175.399999999997, 3400.0, 0.09663134720903462, 0.030148061281079584, 0.04359734610407616], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 8, 0, 0.0, 181.625, 141, 442, 144.5, 442.0, 442.0, 442.0, 0.03936833506389973, 0.010610996560191724, 0.023182720745636265], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 8, 0, 0.0, 251.125, 141, 442, 149.0, 442.0, 442.0, 442.0, 0.0393151304279452, 0.010596656248157102, 0.023112996599241216], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/09e64c54-c000-43bc-be4a-ca3dd89bf426", 3, 0, 0.0, 426.0, 255, 733, 290.0, 733.0, 733.0, 733.0, 0.021568923495028366, 0.02973450227911625, 0.013831633881902955], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 18, 0, 0.0, 298.83333333333337, 136, 1277, 147.5, 1254.5, 1277.0, 1277.0, 0.1288161793121216, 12.909642718486552, 0.07449980856484463], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 18, 0, 0.0, 282.3333333333333, 136, 981, 142.0, 981.0, 981.0, 981.0, 0.12881525745160483, 4.239302295416324, 0.0746250715640319], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 8, 0, 0.0, 213.375, 140, 422, 147.5, 422.0, 422.0, 422.0, 0.03931493721895963, 0.010519817185541932, 0.02242180013268791], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 18, 0, 0.0, 175.83333333333331, 138, 444, 143.0, 428.70000000000005, 444.0, 444.0, 0.12853562221952455, 0.09552305518462714, 0.0645188572469098], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 8, 0, 0.0, 216.5, 142, 427, 149.0, 427.0, 427.0, 427.0, 0.03936717269886573, 0.029256267992028146, 0.01976047535861034], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 18, 0, 0.0, 173.88888888888889, 135, 442, 142.0, 407.80000000000007, 442.0, 442.0, 0.12880880479741236, 0.055962505903736894, 0.07225927960097896], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 8, 0, 0.0, 183.37500000000003, 144, 424, 149.5, 424.0, 424.0, 424.0, 0.039102595434771986, 0.03077801945354123, 0.013899750720954103], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9ea7f927-9f36-4ee3-b773-61600c01bf10", 1, 0, 0.0, 238.0, 238, 238, 238.0, 238.0, 238.0, 238.0, 4.201680672268908, 0.7590926995798319, 2.8968618697478994], "isController": false}, {"data": ["deleteAccount", 14, 2, 14.285714285714286, 685.4285714285714, 139, 1338, 663.0, 1230.5, 1338.0, 1338.0, 0.09441151280961918, 0.018229008611678702, 0.0642493526067693], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1206.0, 814, 1883, 1077.0, 1697.4, 1866.3999999999996, 1883.0, 0.0933101094838618, 0.0482952715102019, 0.04291900543642471], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 8, 0, 0.0, 471.12499999999994, 290, 864, 303.0, 864.0, 864.0, 864.0, 0.03928539859947554, 0.06088469489977313, 0.08835378220175016], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/dcc6aa4f-a594-4157-be2f-2d18631f60ad", 3, 0, 0.0, 1001.3333333333334, 252, 1920, 832.0, 1920.0, 1920.0, 1920.0, 0.02778498129144593, 0.027866382603823216, 0.017817842820360835], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c5179f09-1a90-4479-a93c-0ceb5d276b87", 3, 0, 0.0, 441.3333333333333, 235, 604, 485.0, 604.0, 604.0, 604.0, 0.06707507937217726, 0.030349726669051558, 0.04301364139426732], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/bd1613fa-435f-4b50-8b93-500db15416bf", 3, 0, 0.0, 639.6666666666667, 245, 1338, 336.0, 1338.0, 1338.0, 1338.0, 0.0313663167579775, 0.026148807687884235, 0.02011446745221864], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d0e85c95-98dd-4984-9337-4695c9009fc3", 3, 0, 0.0, 778.0, 438, 1197, 699.0, 1197.0, 1197.0, 1197.0, 0.019706504460238843, 0.023292421124715898, 0.012637309175348476], "isController": false}, {"data": ["addBook", 61, 6, 9.836065573770492, 1345.0163934426232, 732, 3117, 1125.0, 2227.8, 2508.9, 3117.0, 0.2896857621822361, 86.32542032632388, 1.054785632535985], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 348.2321428571429, 141, 3190, 149.0, 597.6, 1030.2999999999965, 3190.0, 0.2574594271527746, 0.19133459381177878, 0.12445548480529631], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 820.9642857142858, 691, 1181, 734.0, 1051.8000000000002, 1135.95, 1181.0, 0.25735530657450895, 75.67100513331924, 0.12943162391198448], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/83db7e35-cb75-4e8c-9366-029fba0627ab", 3, 0, 0.0, 479.0, 278, 627, 532.0, 627.0, 627.0, 627.0, 0.023391265701387103, 0.023459794800121638, 0.015000258278558788], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 191.2321428571429, 136, 471, 146.0, 423.6, 431.95, 471.0, 0.2580169553999263, 0.4565690656100258, 0.1254809021378548], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 1087.5714285714284, 938, 1484, 1024.5, 1321.1000000000001, 1405.75, 1484.0, 0.2569738574988184, 231.22552868929566, 0.12898883081483659], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 21, 0, 0.0, 150.42857142857144, 144, 168, 150.0, 153.8, 166.59999999999997, 168.0, 0.11575094805538406, 0.08647409693590705, 0.041145844816562305], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 178, 6, 3.3707865168539324, 226.23595505617988, 136, 1903, 150.5, 374.4999999999999, 453.9499999999997, 1451.9100000000046, 0.7619406371193507, 1.5992551749360056, 0.3681077212303201], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 7, 0, 0.0, 190.42857142857142, 142, 428, 152.0, 428.0, 428.0, 428.0, 0.038867943386064176, 0.030099881938621963, 0.013816339250515], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 21, 0, 0.0, 147.61904761904762, 139, 155, 149.0, 152.0, 154.7, 155.0, 0.09827963833093095, 0.07975622993457385, 0.03493534018794811], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c5179f09-1a90-4479-a93c-0ceb5d276b87", 1, 0, 0.0, 260.0, 260, 260, 260.0, 260.0, 260.0, 260.0, 3.8461538461538463, 0.6948617788461539, 2.6517427884615383], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 7, 0, 0.0, 373.00000000000006, 286, 581, 295.0, 581.0, 581.0, 581.0, 0.039723524271073334, 0.061563704119329474, 0.08933913710574402], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b3100b45-20cb-45cb-b88a-40e5315bb213", 1, 0, 0.0, 235.0, 235, 235, 235.0, 235.0, 235.0, 235.0, 4.25531914893617, 1.3588763297872342, 2.5390625], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 18, 0, 0.0, 509.5555555555557, 286, 1680, 296.5, 1445.1000000000004, 1680.0, 1680.0, 0.12840083888548073, 17.244890270783102, 0.28512621178291697], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 150.36363636363635, 141, 168, 150.0, 165.4, 168.0, 168.0, 0.0603752044523969, 0.05005717634773923, 0.02146149845768796], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 14, 0, 0.0, 145.64285714285714, 137, 153, 144.5, 152.0, 153.0, 153.0, 0.06937527564283626, 0.05386068763286604, 0.024660742513664454], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7e806872-9089-4025-81ce-8681b6bfdc0b", 2, 0, 0.0, 346.0, 278, 414, 346.0, 414.0, 414.0, 414.0, 0.02052882246674331, 0.028848608915667595, 0.01276034716804894], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=facaa116-9a67-4689-9877-fa7d1de9f943", 1, 0, 0.0, 492.0, 492, 492, 492.0, 492.0, 492.0, 492.0, 2.032520325203252, 0.36720337906504064, 1.4013274898373984], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 21, 0, 0.0, 170.2380952380952, 136, 431, 144.0, 367.6000000000002, 430.09999999999997, 431.0, 0.12223231123838793, 0.09083866098868477, 0.06135489060208144], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 21, 0, 0.0, 254.1904761904762, 140, 444, 148.0, 442.8, 443.9, 444.0, 0.12202137117157948, 0.041377410648398324, 0.0691023185513158], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 21, 0, 0.0, 236.4761904761905, 135, 1265, 142.0, 439.0, 1182.7999999999988, 1265.0, 0.12203768058671069, 5.260360899199782, 0.07124539816246121], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 21, 0, 0.0, 332.00000000000006, 137, 1022, 404.0, 443.0, 964.0999999999992, 1022.0, 0.12223231123838793, 1.7428222167411702, 0.07147839070976228], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=97c211f5-1ec2-4bf2-8033-ea5971e046e9", 1, 0, 0.0, 614.0, 614, 614, 614.0, 614.0, 614.0, 614.0, 1.6286644951140066, 0.2942411441368078, 1.1228878257328991], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 36.36363636363637, 0.6019563581640331], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 9.090909090909092, 0.1504890895410083], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 9.090909090909092, 0.1504890895410083], "isController": false}, {"data": ["401/Unauthorized", 10, 45.45454545454545, 0.7524454477050414], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1329, 22, "401/Unauthorized", 10, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 15, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 178, 6, "401/Unauthorized", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
