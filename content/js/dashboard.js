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

    var data = {"OkPercent": 98.96743447180302, "KoPercent": 1.0325655281969817};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7683923705722071, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cc77c1c2-9738-4367-a7be-81268e481b94"], "isController": false}, {"data": [0.6785714285714286, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6785714285714286, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9772727272727273, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9772727272727273, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=83c0bead-bf57-4e6b-b897-e7648b7a0574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/decbad6a-8d1c-40f4-abbc-05be63c33eab"], "isController": false}, {"data": [0.8928571428571429, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/7340a352-e6df-4c97-a9f4-8d97719ed48c"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/5514f46e-7f45-4586-868c-7a6a5296c671"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/aadfde34-e5c5-4168-b19d-b8669a7f0749"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/95baaff8-2b69-4dc8-9b99-ea78f16735e8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7619047619047619, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7619047619047619, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e564a128-a561-43cc-94f7-6ffa2c0d19c6"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e564a128-a561-43cc-94f7-6ffa2c0d19c6"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/557805e4-3c39-4b1d-938c-c80b06cfe88b"], "isController": false}, {"data": [0.6818181818181818, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.022727272727272728, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5078c9ab-c811-4562-8821-526d406abcd7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8f47c05c-3afb-4e78-aa67-39959f81be2c"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/64b94191-93b4-45b1-90a9-8a63b323508c"], "isController": false}, {"data": [0.6904761904761905, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/74528e3b-42e7-4d4c-830b-d3357c0348e1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f98e6b8b-e034-40c2-8df8-b3eec4594509"], "isController": false}, {"data": [0.7272727272727273, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.4166666666666667, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "register"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/8500db5e-5847-4cae-b722-ab69e7fbb6b8"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8500db5e-5847-4cae-b722-ab69e7fbb6b8"], "isController": false}, {"data": [0.7083333333333334, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.4074074074074074, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.32608695652173914, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.4090909090909091, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.33035714285714285, 500, 1500, "addBook"], "isController": true}, {"data": [0.9074074074074074, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5514f46e-7f45-4586-868c-7a6a5296c671"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.9907407407407407, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.963855421686747, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7340a352-e6df-4c97-a9f4-8d97719ed48c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/5078c9ab-c811-4562-8821-526d406abcd7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=95baaff8-2b69-4dc8-9b99-ea78f16735e8"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c254c4a7-ede9-4de2-86fa-08038234cfad"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=aadfde34-e5c5-4168-b19d-b8669a7f0749"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/83c0bead-bf57-4e6b-b897-e7648b7a0574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ff576cea-8b90-48c4-9cbd-8657f468e758"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=557805e4-3c39-4b1d-938c-c80b06cfe88b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=decbad6a-8d1c-40f4-abbc-05be63c33eab"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=74528e3b-42e7-4d4c-830b-d3357c0348e1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/cc77c1c2-9738-4367-a7be-81268e481b94"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/8f47c05c-3afb-4e78-aa67-39959f81be2c"], "isController": false}, {"data": [0.9166666666666666, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1259, 13, 1.0325655281969817, 392.3439237490072, 125, 2518, 137.0, 1006.0, 1172.0, 1644.2000000000007, 4.924740267868319, 686.41684562367, 3.595989865704015], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 54, 0, 0.0, 1872.3518518518517, 1518, 2723, 1820.0, 2180.5, 2228.25, 2723.0, 0.24965325936199723, 300.4182829837032, 1.2275431258668514], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cc77c1c2-9738-4367-a7be-81268e481b94", 1, 0, 0.0, 508.0, 508, 508, 508.0, 508.0, 508.0, 508.0, 1.968503937007874, 0.35563791830708663, 1.357191190944882], "isController": false}, {"data": ["deleteBook", 14, 1, 7.142857142857143, 529.3571428571428, 133, 827, 501.5, 790.0, 827.0, 827.0, 0.09063952660270105, 0.01711503895881081, 0.06129675016833055], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, 7.142857142857143, 529.3571428571428, 133, 827, 501.5, 790.0, 827.0, 827.0, 0.09398370054107759, 0.017746503722425856, 0.06355831311005491], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 22, 0, 0.0, 207.59090909090912, 125, 384, 128.5, 382.1, 383.85, 384.0, 0.10184855120435912, 0.03420570571787025, 0.05769669790793817], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 22, 0, 0.0, 164.7727272727273, 126, 394, 129.5, 384.4, 392.65, 394.0, 0.10184525077078337, 0.07568773030914662, 0.05112154189080337], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 22, 0, 0.0, 255.22727272727278, 126, 884, 133.0, 391.5, 810.7999999999989, 884.0, 0.10184807970075183, 1.3874178705186844, 0.0595771481843265], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 22, 0, 0.0, 197.04545454545453, 125, 1118, 129.0, 382.1, 1007.7499999999984, 1118.0, 0.10184525077078337, 4.191681622776764, 0.0594760351180942], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=83c0bead-bf57-4e6b-b897-e7648b7a0574", 1, 0, 0.0, 905.0, 905, 905, 905.0, 905.0, 905.0, 905.0, 1.1049723756906078, 0.19962879834254144, 0.7618266574585635], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/decbad6a-8d1c-40f4-abbc-05be63c33eab", 3, 0, 0.0, 331.0, 249, 479, 265.0, 479.0, 479.0, 479.0, 0.01930017563159825, 0.0228121542051866, 0.012376740232502783], "isController": false}, {"data": ["goToProfile", 14, 1, 7.142857142857143, 265.2857142857143, 128, 558, 248.0, 450.5, 558.0, 558.0, 0.0912236347405665, 0.20717488140927484, 0.0589682912347119], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/7340a352-e6df-4c97-a9f4-8d97719ed48c", 3, 0, 0.0, 376.6666666666667, 247, 508, 375.0, 508.0, 508.0, 508.0, 0.05022853985634637, 0.03229211139852998, 0.03221035921777421], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5514f46e-7f45-4586-868c-7a6a5296c671", 3, 0, 0.0, 389.6666666666667, 249, 555, 365.0, 555.0, 555.0, 555.0, 0.03392590582168544, 0.02828263177387253, 0.021755870595286563], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 130.1764705882353, 127, 140, 129.0, 135.2, 140.0, 140.0, 0.13335215952055976, 0.09910253261244725, 0.06693653319684348], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 128.47058823529412, 125, 134, 128.0, 134.0, 134.0, 134.0, 0.13335320557573285, 0.035682400710694145, 0.07605300005491014], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 837.8, 631, 914, 879.0, 914.0, 914.0, 914.0, 0.06697295632023789, 19.692272869590262, 0.038195514151385675], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/aadfde34-e5c5-4168-b19d-b8669a7f0749", 3, 0, 0.0, 422.33333333333337, 229, 786, 252.0, 786.0, 786.0, 786.0, 0.029971826483105878, 0.024361865471456832, 0.019220214248606312], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 997.0, 880, 1137, 919.0, 1137.0, 1137.0, 1137.0, 0.0665220919867488, 59.85669530304139, 0.03787341760573687], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 328.2, 130, 384, 376.0, 384.0, 384.0, 384.0, 0.0671952694530305, 0.1189041291493079, 0.037206755644402636], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 152.63636363636363, 127, 378, 130.0, 329.00000000000017, 378.0, 378.0, 0.048003491162993676, 0.035674469506873224, 0.024095502400174558], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/95baaff8-2b69-4dc8-9b99-ea78f16735e8", 3, 0, 0.0, 939.0, 229, 2101, 487.0, 2101.0, 2101.0, 2101.0, 0.02487747841878747, 0.024950361656342516, 0.015953330887047958], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 128.72727272727272, 126, 134, 128.0, 133.6, 134.0, 134.0, 0.04800370064892275, 0.012844740212700033, 0.027377110526338757], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 175.45454545454547, 127, 394, 128.0, 390.8, 394.0, 394.0, 0.048002862716176535, 0.012938271591469456, 0.02822043296400222], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 152.1818181818182, 126, 383, 129.0, 333.20000000000016, 383.0, 383.0, 0.04800391013668022, 0.012938553904027091, 0.028267927551189623], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 130.8, 127, 133, 131.0, 133.0, 133.0, 133.0, 0.06742269987459378, 0.050106127543521346, 0.037859426199112714], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 21, 0, 0.0, 595.5238095238095, 127, 1324, 391.0, 1167.6, 1308.7999999999997, 1324.0, 0.1096920786648907, 47.016022470552905, 0.05999805753610698], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 143.11764705882354, 126, 380, 128.0, 181.59999999999982, 380.0, 380.0, 0.1333479754639725, 0.03594144651177384, 0.07839402463799947], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 21, 0, 0.0, 503.2857142857144, 126, 918, 390.0, 898.2, 916.1999999999999, 918.0, 0.1096920786648907, 15.374112016506047, 0.06010517870667816], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 159.11764705882354, 125, 389, 129.0, 384.2, 389.0, 389.0, 0.1333437916699349, 0.03594031884853714, 0.0785217835712605], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e564a128-a561-43cc-94f7-6ffa2c0d19c6", 1, 0, 0.0, 544.0, 544, 544, 544.0, 544.0, 544.0, 544.0, 1.838235294117647, 0.33210305606617646, 1.2673770680147058], "isController": false}, {"data": ["deleteBooks", 13, 0, 0.0, 670.4615384615385, 318, 1537, 544.0, 1346.9999999999998, 1537.0, 1537.0, 0.10557089491635537, 0.019072866757349358, 0.07278618340912782], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 331.09090909090907, 255, 773, 264.0, 719.6000000000001, 773.0, 773.0, 0.04797522733715681, 0.07435223221100377, 0.1078974107006564], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e564a128-a561-43cc-94f7-6ffa2c0d19c6", 3, 0, 0.0, 406.6666666666667, 241, 501, 478.0, 501.0, 501.0, 501.0, 0.05206886975840044, 0.03381425623958623, 0.03339051869272424], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/557805e4-3c39-4b1d-938c-c80b06cfe88b", 3, 0, 0.0, 354.0, 229, 505, 328.0, 505.0, 505.0, 505.0, 0.06991214373936752, 0.030950688634615833, 0.04483298280161264], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 641.0454545454544, 177, 1663, 565.0, 1417.5, 1629.0999999999995, 1663.0, 0.09695516704934577, 0.05955546882230322, 0.043838127288913176], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 21, 0, 0.0, 141.33333333333334, 126, 382, 129.0, 134.6, 357.2999999999996, 382.0, 0.10969093273856471, 0.08151835919340601, 0.05505970647228737], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 21, 0, 0.0, 200.66666666666669, 126, 397, 129.0, 381.4, 395.5, 397.0, 0.10969265163703223, 0.10780526877311382, 0.05817220048682644], "isController": false}, {"data": ["login", 22, 0, 0.0, 2515.0454545454545, 1468, 4502, 2274.5, 3697.4, 4388.149999999999, 4502.0, 0.0978617213876792, 26.743239235488666, 0.18453328855418205], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5078c9ab-c811-4562-8821-526d406abcd7", 1, 0, 0.0, 459.0, 459, 459, 459.0, 459.0, 459.0, 459.0, 2.1786492374727673, 0.3936036220043573, 1.502076525054466], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 147.35294117647055, 128, 387, 132.0, 186.99999999999983, 387.0, 387.0, 0.13425362879661365, 0.1086877522191335, 0.047722969611296254], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8f47c05c-3afb-4e78-aa67-39959f81be2c", 1, 0, 0.0, 598.0, 598, 598, 598.0, 598.0, 598.0, 598.0, 1.6722408026755853, 0.3021138168896321, 1.1529316471571907], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/64b94191-93b4-45b1-90a9-8a63b323508c", 1, 0, 0.0, 527.0, 527, 527, 527.0, 527.0, 527.0, 527.0, 1.8975332068311195, 0.605950545540797, 1.1322195208728651], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 21, 0, 0.0, 763.7142857142857, 256, 1458, 774.0, 1297.6, 1442.3999999999999, 1458.0, 0.10961707103186202, 62.536666461678394, 0.23317585938478724], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/74528e3b-42e7-4d4c-830b-d3357c0348e1", 3, 0, 0.0, 418.0, 233, 558, 463.0, 558.0, 558.0, 558.0, 0.021185991822207154, 0.02504112509975071, 0.013586068974527375], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f98e6b8b-e034-40c2-8df8-b3eec4594509", 1, 0, 0.0, 324.0, 324, 324, 324.0, 324.0, 324.0, 324.0, 3.0864197530864197, 0.9856047453703703, 1.841603973765432], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 22, 0, 0.0, 466.8181818181818, 256, 1245, 508.0, 774.5, 1175.099999999999, 1245.0, 0.1017821122564169, 5.685426442472288, 0.22772663290893277], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 1, 16.666666666666668, 967.1666666666666, 128, 1268, 1049.5, 1268.0, 1268.0, 1268.0, 0.07170000717000072, 71.48497716802896, 0.14244308065055805], "isController": false}, {"data": ["register", 23, 6, 26.08695652173913, 963.3478260869564, 163, 1729, 988.0, 1586.4, 1708.3999999999996, 1729.0, 0.09553835865099838, 0.03009912623940251, 0.0431042204069934], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/8500db5e-5847-4cae-b722-ab69e7fbb6b8", 3, 0, 0.0, 351.0, 234, 534, 285.0, 534.0, 534.0, 534.0, 0.02150398898995764, 0.025416986986502667, 0.013789992939523616], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 305.7058823529411, 257, 519, 261.0, 515.8, 519.0, 519.0, 0.13321004873920606, 0.20644955795812503, 0.2995925217249918], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 14, 0, 0.0, 149.64285714285717, 129, 380, 130.0, 263.0, 380.0, 380.0, 0.08895101340618845, 0.06905864810343733, 0.03161930554673105], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8500db5e-5847-4cae-b722-ab69e7fbb6b8", 1, 0, 0.0, 721.0, 721, 721, 721.0, 721.0, 721.0, 721.0, 1.3869625520110958, 0.2505742891816921, 0.956245665742025], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 12, 0, 0.0, 479.4166666666667, 254, 1269, 507.5, 1081.5000000000007, 1269.0, 1269.0, 0.12179649835067241, 12.315610330499872, 0.27132628140065973], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 7, 0, 0.0, 164.42857142857142, 126, 379, 129.0, 379.0, 379.0, 379.0, 0.04020654677457338, 0.029880060640088225, 0.02018180179895578], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 7, 0, 0.0, 236.42857142857142, 126, 389, 129.0, 389.0, 389.0, 389.0, 0.040204468439492276, 0.01938429728332663, 0.02244674702774108], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 7, 0, 0.0, 304.7142857142857, 127, 1114, 128.0, 1114.0, 1114.0, 1114.0, 0.040206777713957496, 5.177593023047099, 0.023143577685238368], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 7, 0, 0.0, 288.7142857142857, 126, 620, 129.0, 620.0, 620.0, 620.0, 0.04026529074416009, 1.7006355624485898, 0.02321658016819387], "isController": false}, {"data": ["https://demoqa.com/books", 54, 0, 0.0, 1206.5555555555557, 999, 2181, 1050.5, 1645.0, 1698.25, 2181.0, 0.23920583662241357, 286.1733420045449, 0.47233808754933615], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 6, 26.08695652173913, 963.3478260869564, 163, 1729, 988.0, 1586.4, 1708.3999999999996, 1729.0, 0.09758249963936902, 0.030743127858530832, 0.04402647932948094], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 6, 0, 0.0, 299.5, 128, 394, 378.0, 394.0, 394.0, 394.0, 0.057597051030987216, 0.015524205160695774, 0.03391701344891142], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 6, 0, 0.0, 211.83333333333334, 126, 381, 130.5, 381.0, 381.0, 381.0, 0.05760423967203986, 0.015526142724104493, 0.033864992463445306], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 14, 0, 0.0, 201.78571428571428, 125, 1161, 128.5, 647.5, 1161.0, 1161.0, 0.09218228388192767, 5.9477699397687545, 0.05362724941233794], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 14, 0, 0.0, 163.57142857142856, 126, 624, 127.5, 378.5, 624.0, 624.0, 0.09218167691639122, 1.9591049776459435, 0.05371691747764595], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 14, 0, 0.0, 128.78571428571428, 127, 133, 128.5, 133.0, 133.0, 133.0, 0.09218106995884773, 0.06850565843621399, 0.046270576131687245], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 6, 0, 0.0, 169.33333333333334, 125, 379, 128.0, 379.0, 379.0, 379.0, 0.05774505557961599, 0.015451313700014437, 0.03293272701024975], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 14, 0, 0.0, 164.85714285714283, 125, 396, 127.5, 389.0, 396.0, 396.0, 0.09217803529101923, 0.03455390357519094, 0.05201732041743482], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 6, 0, 0.0, 213.0, 128, 382, 131.0, 382.0, 382.0, 382.0, 0.05760589884404163, 0.04281063380890203, 0.02891546094320058], "isController": false}, {"data": ["deleteAccount", 13, 0, 0.0, 571.0, 443, 816, 508.0, 812.0, 816.0, 816.0, 0.10280662074637607, 0.018573461755937083, 0.06997677212912512], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 6, 0, 0.0, 131.0, 128, 137, 130.0, 137.0, 137.0, 137.0, 0.058378820164044484, 0.04595051665255845, 0.02075184623018769], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1230.5454545454547, 839, 2518, 1100.0, 2097.2999999999997, 2468.7999999999993, 2518.0, 0.09615552719453137, 0.04976799747373206, 0.044227786434203394], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 6, 0, 0.0, 513.5, 259, 764, 515.0, 764.0, 764.0, 764.0, 0.05738880918220947, 0.08894144548063128, 0.1290687769010043], "isController": false}, {"data": ["addBook", 56, 5, 8.928571428571429, 1146.5178571428569, 656, 2322, 1016.5, 1852.6000000000001, 1992.4499999999998, 2322.0, 0.2719251817285701, 82.35453102921254, 0.9900297767178631], "isController": true}, {"data": ["https://demoqa.com/books-0", 54, 0, 0.0, 230.9629629629629, 127, 848, 131.0, 515.0, 521.75, 848.0, 0.24013874683150266, 0.1784624866589585, 0.11608269500155645], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5514f46e-7f45-4586-868c-7a6a5296c671", 1, 0, 0.0, 446.0, 446, 446, 446.0, 446.0, 446.0, 446.0, 2.242152466367713, 0.40507637331838564, 1.5458590246636772], "isController": false}, {"data": ["https://demoqa.com/books-3", 54, 0, 0.0, 741.7777777777777, 623, 1137, 640.0, 932.0, 1038.0, 1137.0, 0.2404049487803901, 70.68703713699965, 0.12090678576357508], "isController": false}, {"data": ["https://demoqa.com/books-1", 54, 0, 0.0, 192.8148148148148, 125, 510, 130.0, 382.0, 389.25, 510.0, 0.24093482712926154, 0.42634170581857606, 0.1171733827249729], "isController": false}, {"data": ["https://demoqa.com/books-2", 54, 0, 0.0, 963.1481481481483, 869, 1302, 886.0, 1149.5, 1209.0, 1302.0, 0.24014088265115532, 216.07918833215487, 0.12053946648700571], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 12, 0, 0.0, 131.25, 128, 142, 130.0, 139.9, 142.0, 142.0, 0.11289336281104473, 0.08433927983442306, 0.04013006256173856], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 166, 5, 3.0120481927710845, 189.45180722891564, 127, 1020, 134.0, 328.60000000000025, 385.65, 674.2800000000065, 0.6726012244583737, 1.4304725707345536, 0.323587252535423], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 7, 0, 0.0, 220.00000000000003, 130, 490, 133.0, 490.0, 490.0, 490.0, 0.03966634933587198, 0.030718178733736796, 0.014100147615485743], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7340a352-e6df-4c97-a9f4-8d97719ed48c", 1, 0, 0.0, 672.0, 672, 672, 672.0, 672.0, 672.0, 672.0, 1.488095238095238, 0.26884533110119047, 1.025971912202381], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 22, 0, 0.0, 131.59090909090907, 127, 139, 130.0, 136.7, 138.7, 139.0, 0.10346757467301895, 0.08396636186843627, 0.0367794894345497], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5078c9ab-c811-4562-8821-526d406abcd7", 3, 0, 0.0, 436.33333333333337, 241, 816, 252.0, 816.0, 816.0, 816.0, 0.02246517897259248, 0.02655308100569118, 0.014406381046877342], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=95baaff8-2b69-4dc8-9b99-ea78f16735e8", 1, 0, 0.0, 457.0, 457, 457, 457.0, 457.0, 457.0, 457.0, 2.1881838074398248, 0.3953261761487965, 1.5086501641137855], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 7, 0, 0.0, 561.9999999999999, 256, 1240, 511.0, 1240.0, 1240.0, 1240.0, 0.04011691214396241, 6.909544870049859, 0.08875754878503066], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c254c4a7-ede9-4de2-86fa-08038234cfad", 1, 0, 0.0, 238.0, 238, 238, 238.0, 238.0, 238.0, 238.0, 4.201680672268908, 1.341747636554622, 2.5070575105042017], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=aadfde34-e5c5-4168-b19d-b8669a7f0749", 1, 0, 0.0, 1537.0, 1537, 1537, 1537.0, 1537.0, 1537.0, 1537.0, 0.6506180871828238, 0.11754330676642812, 0.44857067338972023], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 14, 0, 0.0, 350.4285714285715, 254, 1289, 258.0, 900.0, 1289.0, 1289.0, 0.09210041576759118, 8.002836148015236, 0.2054527968922688], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/83c0bead-bf57-4e6b-b897-e7648b7a0574", 3, 0, 0.0, 609.0, 238, 1049, 540.0, 1049.0, 1049.0, 1049.0, 0.017467248908296942, 0.024080012736535664, 0.011201328238719069], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ff576cea-8b90-48c4-9cbd-8657f468e758", 1, 0, 0.0, 261.0, 261, 261, 261.0, 261.0, 261.0, 261.0, 3.8314176245210727, 1.2235093390804597, 2.286129070881226], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=557805e4-3c39-4b1d-938c-c80b06cfe88b", 1, 0, 0.0, 318.0, 318, 318, 318.0, 318.0, 318.0, 318.0, 3.1446540880503147, 0.5681259827044025, 2.168091588050314], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 154.45454545454544, 128, 377, 133.0, 328.8000000000002, 377.0, 377.0, 0.04869432799613987, 0.04037254342648706, 0.017309311904877844], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=decbad6a-8d1c-40f4-abbc-05be63c33eab", 1, 0, 0.0, 489.0, 489, 489, 489.0, 489.0, 489.0, 489.0, 2.044989775051125, 0.36945616053169733, 1.409924591002045], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=74528e3b-42e7-4d4c-830b-d3357c0348e1", 1, 0, 0.0, 1062.0, 1062, 1062, 1062.0, 1062.0, 1062.0, 1062.0, 0.9416195856873822, 0.17011681967984932, 0.649202565913371], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 21, 0, 0.0, 132.99999999999997, 127, 149, 132.0, 142.4, 148.5, 149.0, 0.10476375772632714, 0.08133514393791999, 0.03724024200428035], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cc77c1c2-9738-4367-a7be-81268e481b94", 3, 0, 0.0, 466.33333333333337, 250, 806, 343.0, 806.0, 806.0, 806.0, 0.022948411969891683, 0.027124246049048405, 0.01471626679058809], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 12, 0, 0.0, 149.25, 125, 376, 129.0, 303.10000000000025, 376.0, 376.0, 0.12226807274950328, 0.09086523765856641, 0.06137284120434052], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 12, 0, 0.0, 253.33333333333334, 125, 385, 252.0, 384.4, 385.0, 385.0, 0.12195741653539306, 0.0478976637532395, 0.06870029600081305], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 12, 0, 0.0, 252.58333333333334, 125, 871, 128.5, 724.0000000000005, 871.0, 871.0, 0.12195617708036913, 9.174830293533274, 0.07082350908573519], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8f47c05c-3afb-4e78-aa67-39959f81be2c", 3, 0, 0.0, 546.6666666666666, 249, 948, 443.0, 948.0, 948.0, 948.0, 0.030395752700156032, 0.03048480275689477, 0.019492067975034957], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 12, 0, 0.0, 286.25, 126, 892, 130.5, 778.9000000000003, 892.0, 892.0, 0.12227056438054676, 3.0261765676105274, 0.07112548780860581], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 46.15384615384615, 0.4765687053216839], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 7.6923076923076925, 0.07942811755361398], "isController": false}, {"data": ["401/Unauthorized", 6, 46.15384615384615, 0.4765687053216839], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1259, 13, "406/Not Acceptable", 6, "401/Unauthorized", 6, "Test failed: code expected to contain /200/", 1, "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 6, 1, "Test failed: code expected to contain /200/", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 166, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
