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

    var data = {"OkPercent": 98.22090437361008, "KoPercent": 1.7790956263899185};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7843450479233227, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.15517241379310345, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/adeab3df-98b0-4cbc-b255-84ac67bcf0b7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/80149477-dc3d-4d0f-a9e1-93a03bc77ad7"], "isController": false}, {"data": [0.6153846153846154, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6153846153846154, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/cb2d755c-ed08-4d64-a99b-01862f8a5e01"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8076923076923077, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c729a405-41ff-43c8-836f-e7451ad14358"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.75, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.09090909090909091, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/df56db87-235b-4771-a4fe-742157e672ad"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8fa68932-f0bb-4b9a-a281-65ea8e696af7"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e8d48202-559d-4f51-9ccc-4ee3a88ae83f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6a261ef0-84b8-496a-bc35-14d02d1a9f3e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0f2239b9-70b0-4556-8210-5ed48f2540fe"], "isController": false}, {"data": [0.6578947368421053, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b19ac61d-0669-4c28-b1b7-5f8dfda285ec"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/5acef5cd-0653-45bb-b9f3-b71ada9009bb"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f3bf8d5a-b6b4-4ad9-911f-485e193000f2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.375, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1bfc576c-2291-443c-8a66-389f9e979733"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "register"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=445a7cc9-d60c-4203-a1c0-6e1641c305ea"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cb2d755c-ed08-4d64-a99b-01862f8a5e01"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=80149477-dc3d-4d0f-a9e1-93a03bc77ad7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/6f3d30d8-3e7d-4d1f-820a-c01a9b4238da"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9eb42186-4823-427c-9a0a-b64d2b29364c"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.45689655172413796, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/0f2239b9-70b0-4556-8210-5ed48f2540fe"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=adeab3df-98b0-4cbc-b255-84ac67bcf0b7"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.4090909090909091, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.28688524590163933, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c729a405-41ff-43c8-836f-e7451ad14358"], "isController": false}, {"data": [0.9913793103448276, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5258620689655172, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9138888888888889, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=df56db87-235b-4771-a4fe-742157e672ad"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/b19ac61d-0669-4c28-b1b7-5f8dfda285ec"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5acef5cd-0653-45bb-b9f3-b71ada9009bb"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e8d48202-559d-4f51-9ccc-4ee3a88ae83f"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/445a7cc9-d60c-4203-a1c0-6e1641c305ea"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/9eb42186-4823-427c-9a0a-b64d2b29364c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f3bf8d5a-b6b4-4ad9-911f-485e193000f2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1349, 24, 1.7790956263899185, 348.29651593773156, 98, 2839, 121.0, 883.0, 1083.0, 1556.5, 5.374416343962646, 756.5392578716376, 3.9336088767509683], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 58, 0, 0.0, 1618.8275862068963, 1220, 2228, 1612.5, 1919.3, 2082.2, 2228.0, 0.2578029851807732, 310.22322790311716, 1.2676152640480403], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/adeab3df-98b0-4cbc-b255-84ac67bcf0b7", 3, 0, 0.0, 943.0, 227, 2065, 537.0, 2065.0, 2065.0, 2065.0, 0.018720398370077315, 0.025807580435311665, 0.0120049429651863], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/80149477-dc3d-4d0f-a9e1-93a03bc77ad7", 3, 0, 0.0, 323.6666666666667, 253, 432, 286.0, 432.0, 432.0, 432.0, 0.02532650080622694, 0.025400699539057686, 0.016241278186284853], "isController": false}, {"data": ["deleteBook", 13, 1, 7.6923076923076925, 607.0, 111, 1574, 510.0, 1318.3999999999996, 1574.0, 1574.0, 0.07957202492440657, 0.015075168784506715, 0.05379121486589054], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, 7.6923076923076925, 607.0, 111, 1574, 510.0, 1318.3999999999996, 1574.0, 1574.0, 0.08073430959744632, 0.015295367247953696, 0.054576926988237635], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 14, 0, 0.0, 138.57142857142856, 104, 313, 109.5, 312.0, 313.0, 313.0, 0.07113351252203869, 0.019033771905311133, 0.04056833136022519], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 14, 0, 0.0, 114.64285714285714, 103, 164, 110.0, 140.0, 164.0, 164.0, 0.07113531970245111, 0.05286521317730987, 0.03570659602251941], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cb2d755c-ed08-4d64-a99b-01862f8a5e01", 3, 0, 0.0, 574.0, 204, 928, 590.0, 928.0, 928.0, 928.0, 0.04889577051585038, 0.03143526913047021, 0.03135568617064624], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 14, 0, 0.0, 156.07142857142856, 103, 337, 110.0, 325.0, 337.0, 337.0, 0.07113278967558367, 0.019172509717247162, 0.041887765795289994], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 14, 0, 0.0, 140.14285714285717, 99, 330, 109.0, 326.0, 330.0, 330.0, 0.0711309826237171, 0.01917202266029875, 0.041817237831521185], "isController": false}, {"data": ["goToProfile", 13, 1, 7.6923076923076925, 349.2307692307693, 108, 964, 227.0, 954.0, 964.0, 964.0, 0.07918524474331799, 0.16901219643118193, 0.05118607504629291], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 120.94117647058822, 100, 326, 110.0, 157.19999999999985, 326.0, 326.0, 0.1001838668615341, 0.07445304949377682, 0.050287605045730994], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 120.70588235294116, 100, 331, 109.0, 157.39999999999986, 331.0, 331.0, 0.10018622851889394, 0.02680764317790717, 0.057137458452181704], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 721.5, 575, 855, 728.5, 855.0, 855.0, 855.0, 0.03954027836355968, 11.626154699691586, 0.02255031500421763], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c729a405-41ff-43c8-836f-e7451ad14358", 3, 0, 0.0, 303.3333333333333, 210, 429, 271.0, 429.0, 429.0, 429.0, 0.029340140245870373, 0.0244596676984616, 0.018815128998816617], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 1044.6666666666665, 955, 1177, 1036.0, 1177.0, 1177.0, 1177.0, 0.03951423829719976, 35.55498107844235, 0.02249687590553463], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 177.83333333333331, 102, 327, 108.0, 327.0, 327.0, 327.0, 0.03968044018834982, 0.0702157789270409, 0.02197149373710386], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 16, 0, 0.0, 141.9375, 101, 412, 112.0, 332.2000000000001, 412.0, 412.0, 0.0813818640515961, 0.06048007670240686, 0.04084988097902382], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 16, 0, 0.0, 161.56249999999997, 99, 349, 111.0, 330.1, 349.0, 349.0, 0.08137979441429437, 0.037054032368813224, 0.04555758510546312], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 16, 0, 0.0, 228.49999999999997, 104, 751, 110.5, 747.5, 751.0, 751.0, 0.08137813878024341, 9.172216247781174, 0.04696726564367565], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 16, 0, 0.0, 230.0625, 102, 904, 112.0, 829.8000000000001, 904.0, 904.0, 0.0813777248822566, 3.010161248690327, 0.0470464971975546], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 177.16666666666666, 104, 321, 109.5, 321.0, 321.0, 321.0, 0.039736941447616775, 0.029531066837535515, 0.022313223957401998], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 562.3157894736843, 102, 1323, 686.0, 1207.0, 1323.0, 1323.0, 0.11447162308711892, 54.22607157112303, 0.06211921240510905], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 134.23529411764707, 98, 340, 109.0, 326.4, 340.0, 340.0, 0.1001927236507871, 0.02700507004650121, 0.05890236292751351], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 491.421052631579, 102, 971, 516.0, 899.0, 971.0, 971.0, 0.11433179085706721, 17.707935303250032, 0.062154983136060854], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 157.35294117647058, 100, 348, 108.0, 328.0, 348.0, 348.0, 0.10018918074717556, 0.02700411512326216, 0.058998121084518414], "isController": false}, {"data": ["deleteBooks", 13, 1, 7.6923076923076925, 527.4615384615386, 113, 1542, 447.0, 1190.7999999999997, 1542.0, 1542.0, 0.08109440011977019, 0.015363587522690838, 0.055466084216534525], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 16, 0, 0.0, 413.18750000000006, 209, 1211, 232.5, 1078.0000000000002, 1211.0, 1211.0, 0.08133015467978794, 12.272682614789888, 0.18031228873221536], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 542.3636363636364, 133, 1340, 498.5, 1136.6999999999998, 1314.0499999999997, 1340.0, 0.09221534798719046, 0.05664399793353788, 0.04169502550592693], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 139.6315789473684, 104, 325, 113.0, 310.0, 325.0, 325.0, 0.11447369213806732, 0.08507273409870042, 0.05746042749899082], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 0, 0.0, 226.73684210526315, 101, 403, 309.0, 343.0, 403.0, 403.0, 0.11430977950245165, 0.12094886517462322, 0.06013954065517552], "isController": false}, {"data": ["login", 22, 0, 0.0, 2335.59090909091, 1276, 4398, 2224.0, 4004.7999999999993, 4384.2, 4398.0, 0.09310789935882516, 30.50593860433375, 0.18258703737012508], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 119.11764705882354, 107, 211, 113.0, 137.39999999999992, 211.0, 211.0, 0.09522102480227634, 0.0770881148057491, 0.033848098660184164], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/df56db87-235b-4771-a4fe-742157e672ad", 3, 0, 0.0, 759.3333333333334, 210, 1841, 227.0, 1841.0, 1841.0, 1841.0, 0.025452632650637165, 0.02552720091035583, 0.016322163516196357], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8fa68932-f0bb-4b9a-a281-65ea8e696af7", 1, 0, 0.0, 312.0, 312, 312, 312.0, 312.0, 312.0, 312.0, 3.205128205128205, 1.0235126201923077, 1.9124348958333333], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e8d48202-559d-4f51-9ccc-4ee3a88ae83f", 1, 0, 0.0, 570.0, 570, 570, 570.0, 570.0, 570.0, 570.0, 1.7543859649122808, 0.3169544956140351, 1.2095668859649125], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6a261ef0-84b8-496a-bc35-14d02d1a9f3e", 1, 0, 0.0, 253.0, 253, 253, 253.0, 253.0, 253.0, 253.0, 3.952569169960474, 1.2621973814229248, 2.3584177371541504], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0f2239b9-70b0-4556-8210-5ed48f2540fe", 1, 0, 0.0, 427.0, 427, 427, 427.0, 427.0, 427.0, 427.0, 2.34192037470726, 0.42310084894613587, 1.6146443208430914], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 0, 0.0, 750.842105263158, 214, 1551, 919.0, 1324.0, 1551.0, 1551.0, 0.11423761423761424, 72.01433865252226, 0.24153951155904282], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b19ac61d-0669-4c28-b1b7-5f8dfda285ec", 1, 0, 0.0, 1542.0, 1542, 1542, 1542.0, 1542.0, 1542.0, 1542.0, 0.648508430609598, 0.11716216763942931, 0.44711616407263294], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5acef5cd-0653-45bb-b9f3-b71ada9009bb", 3, 0, 0.0, 718.6666666666666, 466, 1126, 564.0, 1126.0, 1126.0, 1126.0, 0.0609520713545582, 0.028650648123692068, 0.0390871030496353], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f3bf8d5a-b6b4-4ad9-911f-485e193000f2", 3, 0, 0.0, 313.6666666666667, 243, 452, 246.0, 452.0, 452.0, 452.0, 0.11648223645894001, 0.05262934381673462, 0.07469726752086973], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 14, 0, 0.0, 303.7857142857143, 218, 478, 229.5, 463.0, 478.0, 478.0, 0.07108872380507472, 0.11017363738149763, 0.15988020597957722], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 8, 2, 25.0, 943.875, 108, 1413, 1130.5, 1413.0, 1413.0, 1413.0, 0.05264924415428861, 47.24362183199626, 0.09775972324595751], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1bfc576c-2291-443c-8a66-389f9e979733", 1, 0, 0.0, 206.0, 206, 206, 206.0, 206.0, 206.0, 206.0, 4.854368932038835, 1.5501744538834952, 2.896503337378641], "isController": false}, {"data": ["register", 23, 7, 30.434782608695652, 835.2173913043481, 270, 1758, 675.0, 1579.2000000000005, 1753.1999999999998, 1758.0, 0.09310346223440213, 0.02918970640025583, 0.0420056636252869], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=445a7cc9-d60c-4203-a1c0-6e1641c305ea", 1, 0, 0.0, 664.0, 664, 664, 664.0, 664.0, 664.0, 664.0, 1.5060240963855422, 0.2720844314759036, 1.0383330195783131], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cb2d755c-ed08-4d64-a99b-01862f8a5e01", 1, 0, 0.0, 535.0, 535, 535, 535.0, 535.0, 535.0, 535.0, 1.8691588785046729, 0.3376898364485981, 1.288697429906542], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=80149477-dc3d-4d0f-a9e1-93a03bc77ad7", 1, 0, 0.0, 647.0, 647, 647, 647.0, 647.0, 647.0, 647.0, 1.5455950540958268, 0.27923348145285937, 1.0656153400309119], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6f3d30d8-3e7d-4d1f-820a-c01a9b4238da", 1, 0, 0.0, 206.0, 206, 206, 206.0, 206.0, 206.0, 206.0, 4.854368932038835, 1.5501744538834952, 2.896503337378641], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 309.5882352941177, 207, 658, 225.0, 498.79999999999984, 658.0, 658.0, 0.10011955452687621, 0.1551657549161646, 0.22517122468300382], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 18, 0, 0.0, 124.5, 105, 344, 111.0, 143.30000000000032, 344.0, 344.0, 0.09792188010009792, 0.07602333464802524, 0.034808168316831686], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9eb42186-4823-427c-9a0a-b64d2b29364c", 1, 0, 0.0, 411.0, 411, 411, 411.0, 411.0, 411.0, 411.0, 2.4330900243309004, 0.43957192822384433, 1.6775015206812653], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 20, 0, 0.0, 345.95, 217, 643, 327.0, 528.4000000000002, 637.6999999999999, 643.0, 0.10544741337494991, 0.16342289553324757, 0.23715370410401332], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 10, 0, 0.0, 130.5, 101, 342, 109.5, 319.0000000000001, 342.0, 342.0, 0.05752250568034744, 0.04274865900658633, 0.028873601484080646], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 10, 0, 0.0, 150.8, 100, 337, 108.5, 336.1, 337.0, 337.0, 0.0575234983490756, 0.024031789642318887, 0.03232326264654111], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 10, 0, 0.0, 203.89999999999998, 104, 1069, 108.5, 973.5000000000003, 1069.0, 1069.0, 0.057520851308599366, 5.189689612093759, 0.033321649410411276], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 10, 0, 0.0, 222.2, 103, 830, 109.0, 780.7000000000002, 830.0, 830.0, 0.05752283656611675, 1.7053161706760085, 0.03337897410897126], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 113.0, 113, 113, 113.0, 113.0, 113.0, 113.0, 8.849557522123893, 2.609928097345133, 5.470478429203539], "isController": false}, {"data": ["https://demoqa.com/books", 58, 0, 0.0, 1055.8793103448277, 807, 1771, 905.0, 1479.4, 1620.2999999999997, 1771.0, 0.2614273029266336, 312.75794113603683, 0.5162168032398956], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, 30.434782608695652, 835.2173913043481, 270, 1758, 675.0, 1579.2000000000005, 1753.1999999999998, 1758.0, 0.0935054375444659, 0.02931573330623031, 0.042187023579632076], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0f2239b9-70b0-4556-8210-5ed48f2540fe", 3, 0, 0.0, 559.0, 210, 939, 528.0, 939.0, 939.0, 939.0, 0.09251264339459726, 0.04185956195263353, 0.059326141760207236], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 5, 0, 0.0, 235.2, 102, 342, 305.0, 342.0, 342.0, 342.0, 0.04424191479007211, 0.011924578595761624, 0.026052611932044417], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 5, 0, 0.0, 105.2, 101, 113, 102.0, 113.0, 113.0, 113.0, 0.04432584817510483, 0.011947201265946224, 0.02605875058731749], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 18, 0, 0.0, 234.50000000000003, 102, 965, 107.5, 733.7000000000004, 965.0, 965.0, 0.0973720369148211, 9.758387603593029, 0.05631433992578087], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=adeab3df-98b0-4cbc-b255-84ac67bcf0b7", 1, 0, 0.0, 423.0, 423, 423, 423.0, 423.0, 423.0, 423.0, 2.3640661938534278, 0.4271018026004728, 1.6299128250591017], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 18, 0, 0.0, 253.11111111111114, 100, 753, 114.0, 722.4000000000001, 753.0, 753.0, 0.0973720369148211, 3.2045078181631306, 0.056409429805580495], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 18, 0, 0.0, 107.94444444444444, 102, 116, 108.0, 114.2, 116.0, 116.0, 0.09737309040550482, 0.07236418144393474, 0.04887672701995067], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 5, 0, 0.0, 153.8, 107, 333, 110.0, 333.0, 333.0, 333.0, 0.0443238834813751, 0.011860101634664824, 0.02527846479797174], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 18, 0, 0.0, 131.7777777777778, 102, 341, 108.0, 319.40000000000003, 341.0, 341.0, 0.09737045672153673, 0.04230374443500793, 0.05462296671553221], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 5, 0, 0.0, 148.8, 101, 310, 112.0, 310.0, 310.0, 310.0, 0.04431995461636647, 0.032936997522514534, 0.022246539719543327], "isController": false}, {"data": ["deleteAccount", 13, 1, 7.6923076923076925, 566.0769230769231, 108, 1841, 480.0, 1340.5999999999995, 1841.0, 1841.0, 0.07963685593692761, 0.014919945816308402, 0.05419996355082363], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 5, 0, 0.0, 152.4, 105, 313, 115.0, 313.0, 313.0, 313.0, 0.041631280078599855, 0.032768370843116686, 0.014798619090439792], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1132.909090909091, 792, 2839, 917.0, 1687.1999999999998, 2674.149999999998, 2839.0, 0.09428221237496894, 0.048798410701888215, 0.043366134793564805], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 5, 0, 0.0, 392.4, 213, 644, 421.0, 644.0, 644.0, 644.0, 0.04419616023759856, 0.06849541630573136, 0.09939820022186471], "isController": false}, {"data": ["addBook", 61, 13, 21.311475409836067, 1054.0327868852464, 550, 2852, 883.0, 1732.0000000000005, 2349.2999999999997, 2852.0, 0.2851200074785576, 84.96538337101825, 1.037010826380612], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c729a405-41ff-43c8-836f-e7451ad14358", 1, 0, 0.0, 447.0, 447, 447, 447.0, 447.0, 447.0, 447.0, 2.237136465324385, 0.4041701621923937, 1.5424007270693512], "isController": false}, {"data": ["https://demoqa.com/books-0", 58, 0, 0.0, 190.25862068965517, 102, 578, 112.5, 428.70000000000005, 464.29999999999995, 578.0, 0.2622559437144485, 0.1948991925456009, 0.12677411341665235], "isController": false}, {"data": ["https://demoqa.com/books-3", 58, 0, 0.0, 668.2758620689654, 489, 1135, 643.5, 901.1, 1017.6999999999997, 1135.0, 0.26218599836359774, 77.09138891337464, 0.13186112222387972], "isController": false}, {"data": ["https://demoqa.com/books-1", 58, 0, 0.0, 178.0344827586207, 101, 450, 113.0, 335.0, 369.29999999999984, 450.0, 0.26269662616005474, 0.4648498892597843, 0.12775675764424535], "isController": false}, {"data": ["https://demoqa.com/books-2", 58, 0, 0.0, 854.344827586207, 695, 1234, 785.0, 1091.5, 1192.05, 1234.0, 0.2620024212637551, 235.75023920425798, 0.13151293411090834], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 20, 0, 0.0, 138.14999999999998, 104, 330, 115.5, 295.0000000000002, 328.79999999999995, 330.0, 0.10729786423601238, 0.08015904896538034, 0.038141037677645026], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 180, 13, 7.222222222222222, 178.7388888888889, 102, 1706, 114.0, 317.00000000000006, 366.34999999999985, 1313.959999999999, 0.7791735565809864, 1.6580180881894604, 0.37411068025098043], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 10, 0, 0.0, 134.1, 108, 328, 112.5, 307.1000000000001, 328.0, 328.0, 0.056402215479024014, 0.043678668823111375, 0.02004922503355932], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=df56db87-235b-4771-a4fe-742157e672ad", 1, 0, 0.0, 646.0, 646, 646, 646.0, 646.0, 646.0, 646.0, 1.5479876160990713, 0.2796657314241486, 1.067264899380805], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 14, 0, 0.0, 112.71428571428572, 105, 116, 113.0, 116.0, 116.0, 116.0, 0.07116460882339486, 0.057751747980704225, 0.02529679454269114], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b19ac61d-0669-4c28-b1b7-5f8dfda285ec", 3, 0, 0.0, 580.3333333333334, 236, 964, 541.0, 964.0, 964.0, 964.0, 0.023008781685009777, 0.0271956010085516, 0.014754980442535568], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5acef5cd-0653-45bb-b9f3-b71ada9009bb", 1, 0, 0.0, 220.0, 220, 220, 220.0, 220.0, 220.0, 220.0, 4.545454545454545, 0.8212002840909091, 3.133877840909091], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 10, 0, 0.0, 381.2, 211, 1171, 221.0, 1120.9, 1171.0, 1171.0, 0.05748613147078267, 6.957522913612715, 0.12781682044206835], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e8d48202-559d-4f51-9ccc-4ee3a88ae83f", 3, 0, 0.0, 281.6666666666667, 191, 432, 222.0, 432.0, 432.0, 432.0, 0.02293122162261324, 0.031612540225184595, 0.014705243032730497], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 18, 0, 0.0, 378.8888888888889, 213, 1074, 229.0, 878.7000000000003, 1074.0, 1074.0, 0.09731623451049934, 13.070068702558336, 0.21609990660344716], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 16, 0, 0.0, 124.93750000000001, 102, 332, 113.5, 180.80000000000015, 332.0, 332.0, 0.07818761117300964, 0.06482547059168475, 0.02779325240915577], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 113.63157894736844, 106, 131, 111.0, 126.0, 131.0, 131.0, 0.1149432240969395, 0.08923814761432314, 0.040858724190708955], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/445a7cc9-d60c-4203-a1c0-6e1641c305ea", 3, 0, 0.0, 297.3333333333333, 204, 480, 208.0, 480.0, 480.0, 480.0, 0.023824272168485254, 0.028159483152268867, 0.015277934951795556], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9eb42186-4823-427c-9a0a-b64d2b29364c", 3, 0, 0.0, 312.0, 199, 523, 214.0, 523.0, 523.0, 523.0, 0.02626579230762496, 0.03104527730110229, 0.016843623322272516], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 20, 0, 0.0, 120.60000000000002, 102, 312, 110.5, 132.10000000000005, 303.0999999999999, 312.0, 0.10563454672216002, 0.0785037988823865, 0.053023590835146725], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f3bf8d5a-b6b4-4ad9-911f-485e193000f2", 1, 0, 0.0, 212.0, 212, 212, 212.0, 212.0, 212.0, 212.0, 4.716981132075471, 0.8521889740566038, 3.252137382075472], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 20, 0, 0.0, 142.70000000000002, 103, 341, 111.0, 326.40000000000003, 340.34999999999997, 341.0, 0.1055158405655649, 0.0282337307763328, 0.06017700282254874], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 20, 0, 0.0, 182.1, 102, 331, 111.5, 325.3, 330.75, 331.0, 0.10563789442548831, 0.028472713731869898, 0.06210352777748434], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 20, 0, 0.0, 190.14999999999998, 100, 433, 112.0, 338.7, 428.29999999999995, 433.0, 0.10551138731647614, 0.028438616112643957, 0.06213219389827647], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 29.166666666666668, 0.5189028910303929], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 4.166666666666667, 0.07412898443291327], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 4.166666666666667, 0.07412898443291327], "isController": false}, {"data": ["401/Unauthorized", 15, 62.5, 1.111934766493699], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1349, 24, "401/Unauthorized", 15, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 8, 2, "Test failed: code expected to contain /200/", 1, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 180, 13, "401/Unauthorized", 13, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
